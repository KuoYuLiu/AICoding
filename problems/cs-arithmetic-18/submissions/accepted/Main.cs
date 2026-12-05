using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        string s = Console.ReadLine().Trim();
        long m = long.Parse(Console.ReadLine()), r = 0;
        int r3 = 0, r9 = 0, r11 = 0;
        foreach (char c in s)
        {
            int d = c - '0';
            r = (r * 10 + d) % m;
            r3 = (r3 * 10 + d) % 3;
            r9 = (r9 * 10 + d) % 9;
            r11 = (r11 * 10 + d) % 11;
        }
        Console.WriteLine(r);
        Console.WriteLine(r3 == 0 ? "yes" : "no");
        Console.WriteLine(r9 == 0 ? "yes" : "no");
        Console.WriteLine(r11 == 0 ? "yes" : "no");
    }
}
