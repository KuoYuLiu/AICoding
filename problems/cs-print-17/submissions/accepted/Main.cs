using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        string[] p = Console.ReadLine().Split();
        long a = long.Parse(p[0]), b = long.Parse(p[1]);
        string sa = a.ToString(), sb = "+" + b, ss = (a + b).ToString();
        int w = Math.Max(sa.Length, Math.Max(sb.Length, ss.Length));
        Console.WriteLine(sa.PadLeft(w));
        Console.WriteLine(sb.PadLeft(w));
        Console.WriteLine(new string('-', w));
        Console.WriteLine(ss.PadLeft(w));
    }
}
