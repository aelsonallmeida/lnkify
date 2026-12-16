import InputError from '@/components/input-error';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { Head, useForm } from '@inertiajs/react';

export default function Criar() {
    const form = useForm({ name: '' });
    return (
        <AppLayout breadcrumbs={[{ title: 'Nova organização', href: route('organizations.create') }]}>
            <Head title="Nova organização" />
            <div className="mx-auto flex w-full max-w-xl flex-col gap-6 p-4 md:p-8">
                <PageHeader
                    titulo="Nova organização"
                    descricao="Um espaço separado, com sua própria equipe, páginas e dados. Você será o proprietário."
                />
                <form
                    className="surface space-y-5 p-6"
                    onSubmit={(e) => {
                        e.preventDefault();
                        form.post(route('organizations.store'));
                    }}
                >
                    <div className="grid gap-2">
                        <Label htmlFor="name">Nome da organização</Label>
                        <Input
                            id="name"
                            autoFocus
                            required
                            maxLength={120}
                            placeholder="Ex.: Studio Aurora"
                            value={form.data.name}
                            onChange={(e) => form.setData('name', e.target.value)}
                        />
                        <InputError message={form.errors.name} />
                    </div>
                    <Button type="submit" className="w-full" disabled={form.processing}>
                        Criar organização
                    </Button>
                </form>
            </div>
        </AppLayout>
    );
}
