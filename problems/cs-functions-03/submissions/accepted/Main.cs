using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void line(int n, char c) {
        for (int i = 0; i < n; i++) Console.Write(c);
        Console.WriteLine();
    }

    static void Main()
    {
        string[] p = Console.ReadLine().Split();
        int n = int.Parse(p[0]);
        char c = p[1][0];
        line(n, c);
        Console.WriteLine("Title");
        line(n, c);
    }
}
