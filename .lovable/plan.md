

## Promover usuario para Admin

### Objetivo
Tornar o usuario `janinedecamposmkt@gmail.com` (user_id: `8014433b-4256-47f6-860d-9ea6fac7a909`) administrador da plataforma, com as mesmas permissoes do `powermembros@gmail.com`.

### Alteracao

Executar o seguinte comando SQL no banco de dados:

```text
UPDATE profiles 
SET role = 'admin' 
WHERE user_id = '8014433b-4256-47f6-860d-9ea6fac7a909';
```

Nenhum arquivo de codigo sera alterado. Apenas a coluna `role` do perfil sera atualizada de `user` para `admin`.

Apos a alteracao, o usuario tera acesso ao painel de administracao e todas as permissoes de admin (criar grupos, gerenciar usuarios, moderar conteudo, etc).

