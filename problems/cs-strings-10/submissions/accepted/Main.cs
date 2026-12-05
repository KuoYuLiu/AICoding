using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int k = int.Parse(Console.ReadLine());
        char[] s = Console.ReadLine().ToCharArray();
        for (int i = 0; i < s.Length; i++) {
            if (s[i] >= 'a' && s[i] <= 'z') s[i] = (char)('a' + (s[i] - 'a' + k) % 26);
            else if (s[i] >= 'A' && s[i] <= 'Z') s[i] = (char)('A' + (s[i] - 'A' + k) % 26);
        }
        Console.WriteLine(new string(s));
    }
}
