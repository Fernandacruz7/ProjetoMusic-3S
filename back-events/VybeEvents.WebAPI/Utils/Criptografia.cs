namespace VybeEvents.WebAPI.Utils;

public static class Criptografia
{
    public static string GerarHash(string senha)
    {
        return BCrypt.Net.BCrypt.HashPassword(senha);
    }

    public static bool CompararHash(string senhaInformada, string senhaBanco)
    {
        if (string.IsNullOrEmpty(senhaInformada) || string.IsNullOrEmpty(senhaBanco))
            return false;

        // Compatibilidade com senhas legadas em texto plano (ex.: seed inicial do banco)
        if (!senhaBanco.StartsWith("$2", StringComparison.Ordinal))
            return string.Equals(senhaInformada, senhaBanco, StringComparison.Ordinal);

        try
        {
            return BCrypt.Net.BCrypt.Verify(senhaInformada, senhaBanco);
        }
        catch (BCrypt.Net.SaltParseException)
        {
            return false;
        }
    }
}
