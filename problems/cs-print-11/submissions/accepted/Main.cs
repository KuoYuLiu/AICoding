using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        string[] p = Console.ReadLine().Split();
        char c = p[0][0];
        int n = int.Parse(p[1]);
        for (int i = 0; i < n; i++)
        {
            for (int j = 0; j < n; j++) Console.Write((j > 0 ? " " : "") + c);
            Console.WriteLine();
        }
    }
}
