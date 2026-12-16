<?php

namespace App\Http\Controllers\Studio;

use App\Http\Controllers\Controller;
use App\Models\BusinessCard;
use App\Models\CardLead;
use App\Models\Page;
use App\Models\PageLink;
use App\Services\MercadoPago;
use App\Support\Audit;
use App\Support\Cartoes;
use App\Support\Personalizacao;
use App\Support\Planos;
use App\Support\Tenancy;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

/** Lnkify Studio — Cartão de visitas virtual. */
class CartaoController extends Controller
{
    public function index(Request $request, Tenancy $tenancy, MercadoPago $mp): Response
    {
        $org = $tenancy->current();
        $principal = BusinessCard::principal($org);
        $cartoes = BusinessCard::orderBy('id')->get();
        $atual = $cartoes->firstWhere('id', (int) $request->query('cartao')) ?? $principal;
        $user = $request->user();

        return Inertia::render('studio/cartao', [
            'cartao' => Cartoes::paraFront($atual, $org),
            'cartoes' => $cartoes->map(fn ($c) => ['id' => $c->id, 'name' => $c->name, 'slug' => $c->slug]),
            'limite' => Cartoes::limite($org),
            'modelos' => Cartoes::modelosParaFront(),
            'redes' => array_values(array_diff(Page::REDES, ['whatsapp', 'email', 'site'])),
            'contatos' => CardLead::where('business_card_id', $atual->id)->latest('id')->limit(200)->get(['id', 'name', 'phone', 'email', 'message', 'read', 'created_at']),
            'naoLidos' => CardLead::where('read', false)->count(),
            'plano' => Planos::situacao($org),
            'planos' => Planos::paraFront(),
            'pagamentoDisponivel' => $mp->configurado(),
            'pode' => ['editar' => $user->hasPermissionIn($org, 'content.edit'), 'pagar' => $user->hasPermissionIn($org, 'billing.manage')],
            'logoMarca' => $org->logoUrl(),
            'marca' => $org->brand,
            'abaInicial' => in_array($request->query('aba'), ['dados', 'modelo', 'personalizar', 'compartilhar', 'contatos'], true) ? $request->query('aba') : 'dados',
        ]);
    }

    public function store(Request $request, Tenancy $tenancy): RedirectResponse
    {
        $org = $tenancy->current();
        if (BusinessCard::count() >= Cartoes::limite($org)) {
            return back()->with('erro', $org->temRecurso('cartoes_equipe') ? 'Limite de cartões atingido.' : 'Vários cartões (um para cada pessoa da equipe) fazem parte do plano Loja.');
        }
        $nome = $request->validate(['name' => ['required', 'string', 'min:2', 'max:80']], [], ['name' => 'nome'])['name'];
        $c = new BusinessCard(['slug' => BusinessCard::sugerirSlug($nome), 'name' => $nome, 'company' => BusinessCard::orderBy('id')->value('company'), 'template' => config('cartoes.padrao'), 'mode' => 'auto']);
        $c->save();
        Audit::log('card.created', $c, ['nome' => $nome]);

        return to_route('studio.cards', ['cartao' => $c->id])->with('sucesso', 'Cartão criado.');
    }

    public function update(Request $request, BusinessCard $card, Tenancy $tenancy): RedirectResponse
    {
        $org = $tenancy->current();
        $d = $request->validate([
            'slug' => ['required', 'string', 'min:3', 'max:30', 'regex:/^[a-z0-9-]+$/'],
            'name' => ['required', 'string', 'min:2', 'max:80'],
            'role' => ['nullable', 'string', 'max:80'],
            'company' => ['nullable', 'string', 'max:80'],
            'about' => ['nullable', 'string', 'max:300'],
            'phone' => ['nullable', 'string', 'max:30'],
            'whatsapp' => ['nullable', 'string', 'max:30'],
            'email' => ['nullable', 'email', 'max:150'],
            'website' => ['nullable', 'string', 'max:300'],
            'address' => ['nullable', 'string', 'max:200'],
            'pix' => ['nullable', 'string', 'max:150'],
            'socials' => ['nullable', 'array'],
            'socials.*' => ['nullable', 'string', 'max:200'],
            'template' => ['required', Rule::in(array_keys(Cartoes::modelos()))],
            'mode' => ['required', Rule::in(Page::MODOS)],
            'custom' => ['nullable', 'array'],
            'lead_form' => ['boolean'],
            'show_on_page' => ['boolean'],
            'published' => ['boolean'],
        ], ['slug.regex' => 'Use só letras minúsculas, números e hífen.'], ['name' => 'nome', 'role' => 'cargo', 'company' => 'empresa', 'about' => 'apresentação', 'phone' => 'telefone', 'website' => 'site', 'address' => 'endereço', 'slug' => 'endereço do cartão']);

        $erros = [];
        $slug = strtolower($d['slug']);
        if ($slug !== $card->slug && ! BusinessCard::slugDisponivel($slug, $card->id)) {
            $erros['slug'] = 'Este endereço já está em uso ou não pode ser usado.';
        }
        $custom = Personalizacao::cartao($d['custom'] ?? null);
        if ($custom != $card->custom && $custom !== null && ! $org->temRecurso('temas_pro')) {
            $erros['custom'] = 'Personalizar cores e fontes do cartão faz parte dos planos pagos.';
        }
        if (! Cartoes::liberado($d['template'], $org)) {
            $erros['template'] = 'Este modelo faz parte dos planos pagos.';
        }
        foreach (['phone' => 'telefone', 'whatsapp' => 'whatsapp', 'website' => 'link'] as $campo => $tipo) {
            if (filled($d[$campo] ?? null) && PageLink::montarUrl($tipo, $d[$campo]) === null) {
                $erros[$campo] = $campo === 'website' ? 'Endereço inválido, ex.: meusite.com.br' : 'Número inválido. Use DDD, ex.: (11) 91234-5678';
            }
        }
        $redes = [];
        foreach (($d['socials'] ?? []) as $rede => $valor) {
            if (! in_array($rede, Page::REDES, true) || trim((string) $valor) === '') {
                continue;
            }
            if (PageController::urlDaRede($rede, (string) $valor) === null) {
                $erros["socials.$rede"] = 'Endereço inválido.';
            }
            $redes[$rede] = trim((string) $valor);
        }
        if ($erros) {
            throw ValidationException::withMessages($erros);
        }

        $card->fill(collect($d)->except(['socials', 'custom'])->all() + ['slug' => $slug, 'socials' => $redes, 'custom' => $custom]);
        $campos = array_keys($card->getDirty());
        $card->save();
        if ($campos) {
            Audit::log('card.updated', $card, ['campos' => $campos]);
        }

        return back()->with('sucesso', 'Cartão salvo.');
    }

    public function imagem(Request $request, BusinessCard $card, string $tipo): RedirectResponse
    {
        abort_unless(in_array($tipo, ['foto', 'logo'], true), 404);
        $request->validate(['arquivo' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048', 'dimensions:min_width=64,min_height=64,max_width=4000,max_height=4000']], [], ['arquivo' => $tipo]);
        $campo = $tipo === 'foto' ? 'photo_path' : 'logo_path';
        $antigo = $card->{$campo};
        $card->update([$campo => $request->file('arquivo')->store('cartoes', 'local')]);
        if ($antigo) {
            Storage::disk('local')->delete($antigo);
        }

        return back()->with('sucesso', $tipo === 'foto' ? 'Foto atualizada.' : 'Logo atualizado.');
    }

    public function removerImagem(BusinessCard $card, string $tipo): RedirectResponse
    {
        abort_unless(in_array($tipo, ['foto', 'logo'], true), 404);
        $campo = $tipo === 'foto' ? 'photo_path' : 'logo_path';
        if ($card->{$campo}) {
            Storage::disk('local')->delete($card->{$campo});
            $card->update([$campo => null]);
        }

        return back();
    }

    public function destroy(BusinessCard $card): RedirectResponse
    {
        if (BusinessCard::count() <= 1) {
            return back()->with('erro', 'Você precisa ter pelo menos um cartão.');
        }
        foreach (['photo_path', 'logo_path'] as $f) {
            if ($card->{$f}) {
                Storage::disk('local')->delete($card->{$f});
            }
        }
        Audit::log('card.deleted', $card, ['nome' => $card->name]);
        $card->delete();

        return to_route('studio.cards')->with('sucesso', 'Cartão removido.');
    }

    public function marcarLidos(BusinessCard $card): RedirectResponse
    {
        CardLead::where('business_card_id', $card->id)->update(['read' => true]);

        return back();
    }

    public function exportar(BusinessCard $card): StreamedResponse
    {
        $nome = 'contatos-'.$card->slug.'-'.now()->format('Y-m-d').'.csv';

        return response()->streamDownload(function () use ($card) {
            $out = fopen('php://output', 'w');
            fwrite($out, "\xEF\xBB\xBF"); // acentos certos no Excel
            fputcsv($out, ['Data', 'Nome', 'Telefone', 'E-mail', 'Mensagem'], ';');
            CardLead::where('business_card_id', $card->id)->orderBy('id')->each(function (CardLead $l) use ($out) {
                /* evita fórmulas maliciosas ao abrir no Excel */
                $s = fn ($v) => preg_match('/^[=+\-@]/', (string) $v) ? "'".$v : $v;
                fputcsv($out, [$l->created_at->format('d/m/Y H:i'), $s($l->name), $s($l->phone), $s($l->email), $s($l->message)], ';');
            });
            fclose($out);
        }, $nome, ['Content-Type' => 'text/csv; charset=utf-8']);
    }
}
