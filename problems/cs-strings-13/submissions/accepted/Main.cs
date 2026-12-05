using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        string s = Console.ReadLine();
        string t = "";
        foreach (char c in s)
            if (char.IsLetter(c)) t += char.ToLower(c);
        bool ok = true;
        for (int i = 0; i < t.Length / 2; i++)
            if (t[i] != t[t.Length - 1 - i]) ok = false;
        Console.WriteLine(ok ? "yes" : "no");
    }
}
