<?php

namespace App\Http\Controllers\Studio;

use App\Http\Controllers\Controller;
use App\Models\Page;
use App\Models\PageLink;
use App\Support\Audit;
use App\Support\Tenancy;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

/** Botões da Lnkify Page. O escopo de organização impede mexer em botões de outra organização. */
class PageLinkController extends Controller
{
    public const LIMITE = 50;

    public function store(Request $request, Tenancy $tenancy): RedirectResponse
    {
        $page = Page::daOrganizacao($tenancy->current());
        if ($page->links()->count() >= self::LIMITE) {
            throw ValidationException::withMessages(['label' => 'Limite de '.self::LIMITE.' botões atingido.']);
        }
        $dados = $this->validar($request);
        $link = new PageLink($dados);
        $link->page_id = $page->id;
        $link->position = (int) $page->links()->max('position') + 1;
        $link->save();
        Audit::log('page.link_created', $link, ['rotulo' => $link->label]);

        return back()->with('sucesso', 'Botão adicionado.');
    }

    public function update(Request $request, PageLink $link): RedirectResponse
    {
        $link->update($this->validar($request));
        Audit::log('page.link_updated', $link, ['rotulo' => $link->label]);

        return back()->with('sucesso', 'Botão salvo.');
    }

    public function imagem(Request $request, PageLink $link, Tenancy $tenancy): RedirectResponse
    {
        if (! $tenancy->current()->temRecurso('temas_pro')) {
            return back()->with('erro', 'Imagem nos botões faz parte dos planos pagos.');
        }
        $request->validate(['imagem' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:3072', 'dimensions:min_width=80,min_height=80,max_width=6000,max_height=6000']], [], ['imagem' => 'imagem']);
        $antiga = $link->image_path;
        $link->update(['image_path' => $request->file('imagem')->store('botoes', 'local')]);
        if ($antiga) {
            Storage::disk('local')->delete($antiga);
        }

        return back()->with('sucesso', 'Imagem do botão atualizada.');
    }

    public function removerImagem(PageLink $link): RedirectResponse
    {
        if ($link->image_path) {
            Storage::disk('local')->delete($link->image_path);
            $link->update(['image_path' => null]);
        }

        return back();
    }

    public function destroy(PageLink $link): RedirectResponse
    {
        if ($link->image_path) {
            Storage::disk('local')->delete($link->image_path);
        }
        Audit::log('page.link_deleted', $link, ['rotulo' => $link->label]);
        $link->delete();

        return back()->with('sucesso', 'Botão removido.');
    }

    public function reorder(Request $request, Tenancy $tenancy): RedirectResponse
    {
        $page = Page::daOrganizacao($tenancy->current());
        $ids = $request->validate(['ordem' => ['required', 'array', 'max:'.self::LIMITE], 'ordem.*' => ['integer']])['ordem'];
        $meus = $page->links()->pluck('id')->all();
        if (count(array_diff($ids, $meus)) > 0) {
            abort(403);
        }
        DB::transaction(function () use ($ids) {
            foreach (array_values($ids) as $pos => $id) {
                PageLink::whereKey($id)->update(['position' => $pos + 1]);
            }
        });
        Audit::log('page.links_reordered', $page);

        return back();
    }

    private function validar(Request $request): array
    {
        $dados = $request->validate([
            'type' => ['required', Rule::in(PageLink::TIPOS)],
            'label' => ['required', 'string', 'min:1', 'max:60'],
            'value' => ['required', 'string', 'max:500'],
            'icon' => ['nullable', Rule::in(PageLink::ICONES)],
            'highlight' => ['boolean'],
            'active' => ['boolean'],
        ], [], ['label' => 'texto do botão', 'value' => 'destino', 'type' => 'tipo']);

        $url = PageLink::montarUrl($dados['type'], $dados['value']);
        if ($url === null) {
            throw ValidationException::withMessages(['value' => match ($dados['type']) {
                'whatsapp' => 'Informe o número com DDD, ex.: (11) 91234-5678.',
                'email' => 'Informe um e-mail válido.',
                'telefone' => 'Informe um telefone válido.',
                default => 'Informe um endereço válido, ex.: meusite.com.br',
            }]);
        }

        return [
            'type' => $dados['type'],
            'label' => $dados['label'],
            'value' => trim($dados['value']),
            'url' => $url,
            'icon' => $dados['icon'] ?? PageLink::iconeSugerido($dados['type'], $url),
            'highlight' => (bool) ($dados['highlight'] ?? false),
            'active' => (bool) ($dados['active'] ?? true),
        ];
    }
}
