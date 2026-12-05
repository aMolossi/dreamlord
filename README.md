# DreamLord

Catálogo de colchões, orçamento, pagamentos simulados e chat de atendimento.

## Como executar

Use um servidor de arquivos estáticos. Com PHP instalado, execute na raiz:

    php -S 127.0.0.1:8080 -t public

Abra http://127.0.0.1:8080/. Para ativar o destinatário de WhatsApp, preencha o campo **whatsapp** em [public/data.js](public/data.js) com o código internacional e o número, apenas dígitos.

Execute os testes de regras com `node --test tests/*.test.cjs`. Os espaços reservados para fotografias podem ser substituídos por fotos que você tem autorização para publicar.

## Licença

O código próprio está sob a [licença MIT](LICENSE). Marcas e imagens têm condições separadas e ficam fora dessa licença.

## Componentes de terceiros

- Ícones Lucide. O aviso está em [public/assets/LUCIDE-LICENSE.txt](public/assets/LUCIDE-LICENSE.txt).
- Fontes DM Sans e Bricolage Grotesque. Veja os arquivos OFL na pasta public/assets.
