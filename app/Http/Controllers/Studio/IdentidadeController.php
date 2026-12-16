<?php

namespace App\Http\Controllers\Studio;

use App\Http\Controllers\Controller;
use App\Models\Page;
use App\Services\MercadoPago;
use App\Support\Audit;
use App\Support\Cartoes;
use App\Support\Personalizacao;
use App\Support\Planos;
use App\Support\Temas;
use App\Support\Tenancy;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

/** Lnkify Studio — Identidade da marca: logo, cores e fontes usadas na página e no cartão. */
class IdentidadeController extends Controller
{
    public function index(Request $request, Tenancy $tenancy, MercadoPago $mp): Response
    {
        $org = $tenancy->current();

        return Inertia::render('studio/identidade', [
            'marca' => $org->brand ?? (object) [],
            'logo' => $org->logoUrl(),
            'nomeOrganizacao' => $org->name,
            'liberado' => $org->temRecurso('temas_pro'),
            'planos' => Planos::paraFront(),
            'pagamentoDisponivel' => $mp->configurado(),
            'podePagar' => $request->user()->hasPermissionIn($org, 'billing.manage'),
            'podeEditar' => $request->user()->hasPermissionIn($org, 'content.edit'),
            'temaBase' => ['chave' => 'essencial'] + Temas::todos()['essencial'],
            'modeloBase' => Cartoes::modelos()['executivo'] + ['chave' => 'executivo', 'efeito' => null],
            'pagina' => ($p = Page::daOrganizacao($org)) ? ['title' => $p->title, 'subtitle' => $p->subtitle, 'avatar' => $p->avatarUrl()] : null,
        ]);
    }

    public function update(Request $request, Tenancy $tenancy): RedirectResponse
    {
        $org = $tenancy->current();
        $org->update(['brand' => Personalizacao::marca($request->input('marca', []))]);
        Audit::log('organization.updated', $org, ['identidade' => true]);

        return back()->with('sucesso', 'Identidade da marca salva.');
    }

    public function logo(Request $request, Tenancy $tenancy): RedirectResponse
    {
        $org = $tenancy->current();
        $request->validate(['logo' => ['required', 'file', 'mimes:jpg,jpeg,png,webp', 'max:2048']], [], ['logo' => 'logo']);
        $antigo = $org->brand_logo_path;
        $org->update(['brand_logo_path' => $request->file('logo')->store('marcas', 'local')]);
        if ($antigo) {
            Storage::disk('local')->delete($antigo);
        }

        return back()->with('sucesso', 'Logo atualizado.');
    }

    public function removerLogo(Tenancy $tenancy): RedirectResponse
    {
        $org = $tenancy->current();
        if ($org->brand_logo_path) {
            Storage::disk('local')->delete($org->brand_logo_path);
            $org->update(['brand_logo_path' => null]);
        }

        return back();
    }
}
