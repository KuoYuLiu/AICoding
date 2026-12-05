using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        string s = Console.ReadLine().Trim();
        bool ok = s.Length == 10 && s[0] >= 'A' && s[0] <= 'Z' && (s[1] == '1' || s[1] == '2');
        for (int i = 2; ok && i < 10; i++)
            if (!char.IsDigit(s[i])) ok = false;
        Console.WriteLine(ok ? "valid" : "invalid");
    }
}
