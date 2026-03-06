

## Analise completa dos agendamentos pendentes

Analisei todos os 8 usuarios com emails pendentes no funil "Boas Vindas Teia". Aqui esta o resultado:

### Usuarios com agendamento CORRETO (24h entre cada email)

Estes usuarios ja estao com emails espacados exatamente 24h e NAO precisam de reagendamento:

| Email | Pendentes | Proximo envio |
|-------|-----------|---------------|
| **vivysantana@live.com** | 1 (Email 7) | 07/03 02:05 UTC |
| **janinedecamposmkt@gmail.com** | 2 (Emails 6-7) | 06/03 06:41 UTC |
| **rodrigoggomides@hotmail.com** | 2 (Emails 6-7) | 07/03 03:06 UTC |
| **templograndemae@gmail.com** | 5 (Emails 3-7) | 06/03 06:51 UTC |
| **lordsalomao@outlook.com** | 5 (Emails 3-7) | 07/03 00:16 UTC |
| **yogacomlarissa@gmail.com** | 6 (Emails 2-7) | 07/03 01:00 UTC |
| **ferreirafabiane33@icloud.com** | 6 (Emails 2-7) | 07/03 02:10 UTC |

### Usuario com PROBLEMA: ferraressopower@gmail.com

O Email 3 foi reagendado para 05/03 mas so foi processado em **06/03 04:14 UTC**. O Email 4 esta agendado para **06/03 06:40 UTC** - apenas 2h depois! Isso significa que ele receberia 2 emails no mesmo dia.

Emails pendentes atuais:
- Email 4: 06/03 06:40 UTC (HOJE - conflito com Email 3 enviado hoje)
- Email 5: 07/03 06:40 UTC
- Email 6: 08/03 06:40 UTC
- Email 7: 09/03 06:40 UTC

### Correcao necessaria

Reagendar os 4 emails pendentes do ferraressopower para manter 24h entre cada um, comecando 24h apos o Email 3 que foi enviado em 06/03 04:14:

- Email 4: **07/03 06:40 UTC** (antes: 06/03)
- Email 5: **08/03 06:40 UTC** (antes: 07/03)
- Email 6: **09/03 06:40 UTC** (antes: 08/03)
- Email 7: **10/03 06:40 UTC** (antes: 09/03)

### Execucao

Usar o insert tool para executar UPDATE nos 4 registros pendentes do ferraressopower em `admin_scheduled_actions`, empurrando cada um 1 dia para frente.

IDs a atualizar:
- `4cd0e5cb` -> 07/03 06:40 UTC
- `604a4af8` -> 08/03 06:40 UTC
- `1e15b340` -> 09/03 06:40 UTC
- `c5630b23` -> 10/03 06:40 UTC

Os demais 7 usuarios estao com agendamento correto e nao precisam de alteracao.

