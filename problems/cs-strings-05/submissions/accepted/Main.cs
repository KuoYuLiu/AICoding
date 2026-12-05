using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        char[] s = Console.ReadLine().Trim().ToCharArray();
        for (int i = 0, j = s.Length - 1; i < j; i++, j--) {
            char t = s[i];
            s[i] = s[j];
            s[j] = t;
        }
        Console.WriteLine(new string(s));
    }
}
