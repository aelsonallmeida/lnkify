<?php

namespace App\Http\Controllers\Organizacao;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Support\Audit;
use App\Support\Tenancy;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AuditController extends Controller
{
    public function index(Request $request, Tenancy $tenancy): Response
    {
        $org = $tenancy->current();
        $acao = (string) $request->query('acao', '');
        $logs = AuditLog::with('user:id,name,email')->where('organization_id', $org->id)
            ->when($acao !== '', fn ($q) => $q->where('action', 'like', $acao.'%'))
            ->latest('id')->paginate(25)->withQueryString()
            ->through(fn ($l) => self::linha($l));

        return Inertia::render('organizacao/auditoria', ['logs' => $logs, 'filtros' => ['acao' => $acao]]);
    }

    public static function linha(AuditLog $l): array
    {
        return [
            'id' => $l->id, 'acao' => $l->action, 'rotulo' => Audit::ROTULOS[$l->action] ?? $l->action,
            'quem' => $l->user ? $l->user->only('id', 'name', 'email') : null, 'meta' => $l->meta,
            'ip' => $l->ip, 'quando' => $l->created_at,
        ];
    }
}
