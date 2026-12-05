using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int[] p = Console.ReadLine().Split().Select(int.Parse).ToArray();

        int a = p[0], b = p[1], c = p[2], t;
        if (a > b) { t = a; a = b; b = t; }
        if (b > c) { t = b; b = c; c = t; }
        if (a > b) { t = a; a = b; b = t; }
        Console.WriteLine(a + " " + b + " " + c);
    }
}
