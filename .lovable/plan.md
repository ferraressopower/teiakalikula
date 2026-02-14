

## Promover usuario para Admin

### Objetivo
Tornar o usuario `janinedecampos@gmail.com` (user_id: `8f0aa785-3d51-43aa-a6bb-af1d5c62bdea`, display_name: "Janz") administrador da plataforma.

### Alteracao

Executar o seguinte comando SQL no banco de dados:

```text
UPDATE profiles 
SET role = 'admin' 
WHERE user_id = '8f0aa785-3d51-43aa-a6bb-af1d5c62bdea';
```

Nenhum arquivo de codigo sera alterado. Apenas a coluna `role` do perfil sera atualizada de `user` para `admin`.

Apos a alteracao, o usuario tera acesso ao painel de administracao e todas as permissoes de admin.

