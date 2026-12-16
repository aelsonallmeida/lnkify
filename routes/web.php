<?php

use App\Http\Controllers\Admin\AdminController;
use App\Http\Controllers\Admin\CampanhaController;
use App\Http\Controllers\Admin\ConfiguracoesController;
use App\Http\Controllers\Admin\ImpersonacaoController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\Organizacao\AuditController;
use App\Http\Controllers\Organizacao\InvitationController;
use App\Http\Controllers\Organizacao\MemberController;
use App\Http\Controllers\Organizacao\OrganizationController;
use App\Http\Controllers\PublicCardController;
use App\Http\Controllers\PublicPageController;
use App\Http\Controllers\Studio\AssinaturaController;
use App\Http\Controllers\Studio\CartaoController;
use App\Http\Controllers\Studio\FigurinhasController;
use App\Http\Controllers\Studio\IdentidadeController;
use App\Http\Controllers\Studio\PageController;
use App\Http\Controllers\Studio\PageLinkController;
use App\Http\Controllers\WebhookController;
use App\Support\Planos;
use App\Support\Temas;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', fn () => auth()->check() ? redirect()->route('dashboard') : Inertia::render('welcome', ['temas' => Temas::paraFront(), 'planos' => Planos::paraFront()]))->name('home');

/* convite: a página abre sem login; aceitar exige estar logado com o e-mail convidado */
Route::get('convite/{token}', [InvitationController::class, 'show'])->name('invitations.show');
Route::post('convite/{token}', [InvitationController::class, 'accept'])->middleware('auth')->name('invitations.accept');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('painel', DashboardController::class)->name('dashboard');

    Route::get('organizacoes/nova', [OrganizationController::class, 'create'])->name('organizations.create');
    Route::post('organizacoes', [OrganizationController::class, 'store'])->name('organizations.store');
    Route::post('organizacoes/{organization}/entrar', [OrganizationController::class, 'switch'])->name('organizations.switch');

    Route::get('organizacao', [OrganizationController::class, 'edit'])->name('organization.edit');
    Route::patch('organizacao', [OrganizationController::class, 'update'])->name('organization.update');
    Route::post('organizacao/sair', [MemberController::class, 'leave'])->name('organization.leave');

    Route::get('equipe', [MemberController::class, 'index'])->middleware('permissao:members.view')->name('members.index');
    Route::patch('equipe/{membership}', [MemberController::class, 'updateRole'])->middleware('permissao:members.update')->name('members.update');
    Route::delete('equipe/{membership}', [MemberController::class, 'destroy'])->middleware('permissao:members.remove')->name('members.destroy');
    Route::post('equipe/convites', [InvitationController::class, 'store'])->middleware(['permissao:members.invite', 'throttle:convites'])->name('invitations.store');
    Route::delete('equipe/convites/{invitation}', [InvitationController::class, 'destroy'])->middleware('permissao:members.invite')->name('invitations.destroy');

    /* Lnkify Studio — editor da página */
    Route::get('pagina', [PageController::class, 'edit'])->middleware('permissao:content.view')->name('studio.page');
    Route::middleware(['permissao:content.edit', 'throttle:120,1'])->group(function () {
        Route::patch('pagina', [PageController::class, 'update'])->name('studio.page.update');
        Route::post('pagina/foto', [PageController::class, 'avatar'])->name('studio.page.avatar');
        Route::delete('pagina/foto', [PageController::class, 'removerAvatar'])->name('studio.page.avatar.destroy');
        Route::post('pagina/capa', [PageController::class, 'capa'])->name('studio.page.cover');
        Route::post('pagina/fundo', [PageController::class, 'fundo'])->name('studio.page.background');
        Route::delete('pagina/fundo', [PageController::class, 'removerFundo'])->name('studio.page.background.destroy');
        Route::patch('identidade', [IdentidadeController::class, 'update'])->name('studio.brand.update');
        Route::post('identidade/logo', [IdentidadeController::class, 'logo'])->name('studio.brand.logo');
        Route::delete('identidade/logo', [IdentidadeController::class, 'removerLogo'])->name('studio.brand.logo.destroy');
        Route::delete('pagina/capa', [PageController::class, 'removerCapa'])->name('studio.page.cover.destroy');
        Route::post('pagina/botoes/{link}/imagem', [PageLinkController::class, 'imagem'])->name('studio.links.image');
        Route::delete('pagina/botoes/{link}/imagem', [PageLinkController::class, 'removerImagem'])->name('studio.links.image.destroy');
        Route::get('pagina/verificar-endereco', [PageController::class, 'verificarSlug'])->name('studio.page.slug');
        Route::post('pagina/botoes', [PageLinkController::class, 'store'])->name('studio.links.store');
        Route::post('pagina/botoes/ordem', [PageLinkController::class, 'reorder'])->name('studio.links.reorder');
        Route::patch('pagina/botoes/{link}', [PageLinkController::class, 'update'])->name('studio.links.update');
        Route::delete('pagina/botoes/{link}', [PageLinkController::class, 'destroy'])->name('studio.links.destroy');
    });

    /* Assinatura (planos e pagamento) */
    Route::get('assinatura', [AssinaturaController::class, 'index'])->name('billing.index');
    Route::post('voltar-ao-admin', [ImpersonacaoController::class, 'sair'])->name('impersonate.stop');
    Route::post('assinatura/pagar', [AssinaturaController::class, 'checkout'])->middleware(['throttle:10,1', 'nao_impersonando'])->name('billing.checkout');
    Route::get('assinatura/retorno/{payment}', [AssinaturaController::class, 'retorno'])->name('assinatura.retorno');
    Route::post('assinatura/pagamentos/{payment}/verificar', [AssinaturaController::class, 'verificar'])->middleware('throttle:20,1')->name('billing.verify');

    Route::get('identidade', [IdentidadeController::class, 'index'])->middleware('permissao:content.view')->name('studio.brand');

    /* Cartão de visitas */
    Route::get('cartao', [CartaoController::class, 'index'])->middleware('permissao:content.view')->name('studio.cards');
    Route::middleware(['permissao:content.edit', 'throttle:120,1'])->group(function () {
        Route::post('cartao', [CartaoController::class, 'store'])->name('studio.cards.store');
        Route::patch('cartao/{card}', [CartaoController::class, 'update'])->name('studio.cards.update');
        Route::delete('cartao/{card}', [CartaoController::class, 'destroy'])->name('studio.cards.destroy');
        Route::post('cartao/{card}/imagem/{tipo}', [CartaoController::class, 'imagem'])->name('studio.cards.image');
        Route::delete('cartao/{card}/imagem/{tipo}', [CartaoController::class, 'removerImagem'])->name('studio.cards.image.destroy');
        Route::post('cartao/{card}/contatos/lidos', [CartaoController::class, 'marcarLidos'])->name('studio.cards.leads.read');
    });
    Route::get('cartao/{card}/contatos.csv', [CartaoController::class, 'exportar'])->middleware('permissao:content.view')->name('studio.cards.leads.export');

    /* Figurinhas para destaques do Instagram */
    Route::get('figurinhas', FigurinhasController::class)->name('studio.stickers');

    Route::get('auditoria', [AuditController::class, 'index'])->middleware('permissao:audit.view')->name('audit.index');

    Route::get('notificacoes', [NotificationController::class, 'index'])->name('notifications.index');
    Route::post('notificacoes/{id}/lida', [NotificationController::class, 'read'])->name('notifications.read');
    Route::post('notificacoes/todas-lidas', [NotificationController::class, 'readAll'])->name('notifications.readAll');

    Route::prefix('admin')->name('admin.')->middleware('superadmin')->group(function () {
        Route::get('/', [AdminController::class, 'dashboard'])->name('dashboard');
        Route::get('usuarios', [AdminController::class, 'users'])->name('users');
        Route::post('usuarios/{user}/suspender', [AdminController::class, 'suspend'])->name('users.suspend');
        Route::post('usuarios/{user}/reativar', [AdminController::class, 'reactivate'])->name('users.reactivate');
        Route::post('usuarios/{user}/confirmar-email', [AdminController::class, 'verifyEmail'])->name('users.verify');
        Route::post('usuarios/{user}/entrar-como', [ImpersonacaoController::class, 'entrar'])->middleware('throttle:20,1')->name('users.impersonate');
        Route::get('auditoria', [AdminController::class, 'audit'])->name('audit');
        Route::get('organizacoes', [AdminController::class, 'organizations'])->name('organizations');
        Route::post('organizacoes/{organization}/plano', [AdminController::class, 'changePlan'])->name('organizations.plan');
        Route::get('configuracoes', [ConfiguracoesController::class, 'index'])->name('settings');
        Route::post('configuracoes/email', [ConfiguracoesController::class, 'email'])->name('settings.email');
        Route::post('configuracoes/email/teste', [ConfiguracoesController::class, 'testarEmail'])->middleware('throttle:5,1')->name('settings.email.test');
        Route::post('configuracoes/mercadopago', [ConfiguracoesController::class, 'mercadoPago'])->name('settings.mp');
        Route::post('configuracoes/planos', [ConfiguracoesController::class, 'planos'])->name('settings.plans');
        Route::get('campanhas', [CampanhaController::class, 'index'])->name('campaigns');
        Route::post('campanhas', [CampanhaController::class, 'store'])->name('campaigns.store');
        Route::post('campanhas/{campaign}/teste', [CampanhaController::class, 'teste'])->middleware('throttle:10,1')->name('campaigns.test');
        Route::post('campanhas/{campaign}/enviar', [CampanhaController::class, 'enviar'])->middleware('throttle:5,1')->name('campaigns.send');
        Route::delete('campanhas/{campaign}', [CampanhaController::class, 'destroy'])->name('campaigns.destroy');
    });
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';

/*
| Lnkify Page — páginas públicas. Ficam por último para nunca encobrir rotas do sistema;
| os endereços reservados (Page::RESERVADOS) também são recusados no cadastro do endereço.
*/
Route::post('webhooks/mercadopago', [WebhookController::class, 'mercadoPago'])->middleware('throttle:120,1')->name('webhooks.mercadopago');
Route::get('descadastrar/{user}', [CampanhaController::class, 'descadastrar'])->middleware('signed')->name('campaigns.unsubscribe');
Route::post('descadastrar/{user}', [CampanhaController::class, 'confirmarDescadastro'])->middleware('signed')->name('campaigns.unsubscribe.confirm');
/* Cartão de visitas público (instalável) */
Route::prefix('c/{slug}')->where(['slug' => '[a-z0-9-]{3,30}'])->group(function () {
    Route::get('/', [PublicCardController::class, 'show'])->middleware('throttle:240,1')->name('cards.show');
    Route::get('manifest.webmanifest', [PublicCardController::class, 'manifest'])->name('cards.manifest');
    Route::get('sw.js', [PublicCardController::class, 'serviceWorker'])->name('cards.sw');
    Route::get('icone-{tamanho}.png', [PublicCardController::class, 'icon'])->whereNumber('tamanho')->name('cards.icon');
    Route::get('foto', [PublicCardController::class, 'photo'])->name('cards.photo');
    Route::get('logo', [PublicCardController::class, 'logo'])->name('cards.logo');
    Route::get('contato.vcf', [PublicCardController::class, 'vcard'])->middleware('throttle:60,1')->name('cards.vcard');
    Route::post('evento', [PublicCardController::class, 'evento'])->middleware('throttle:30,1')->name('cards.event');
    Route::post('contato', [PublicCardController::class, 'lead'])->middleware('throttle:5,1')->name('cards.lead');
});
Route::get('l/{link}/imagem', [PublicPageController::class, 'linkImage'])->whereNumber('link')->name('pages.link_image');
Route::get('marca/{organization}/logo', [PublicPageController::class, 'brandLogo'])->whereNumber('organization')->name('brand.logo');
Route::get('{slug}/fundo', [PublicPageController::class, 'background'])->where('slug', '[a-z0-9-]{3,30}')->name('pages.background');
Route::get('{slug}/capa', [PublicPageController::class, 'cover'])->where('slug', '[a-z0-9-]{3,30}')->name('pages.cover');
Route::get('l/{link}', [PublicPageController::class, 'click'])->whereNumber('link')->middleware('throttle:240,1')->name('pages.click');
Route::get('{slug}/foto', [PublicPageController::class, 'avatar'])->where('slug', '[a-z0-9-]{3,30}')->name('pages.avatar');
Route::get('{slug}', [PublicPageController::class, 'show'])->where('slug', '[A-Za-z0-9-]{3,30}')->middleware('throttle:240,1')->name('pages.show');
