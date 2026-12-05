using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        string[] p = Console.ReadLine().Split();
        int a = int.Parse(p[0]);
        double b = double.Parse(p[1]);
        char c = p[2][0];
        string s = p[3];
        Console.WriteLine(a + 1);
        Console.WriteLine((b * 2).ToString("F1"));
        Console.WriteLine((char)(c + 1));
        Console.WriteLine(s.Length);
    }
}
