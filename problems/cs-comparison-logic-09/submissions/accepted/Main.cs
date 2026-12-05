using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int[] p = Console.ReadLine().Split().Select(int.Parse).ToArray();

        int a = p[0], b = p[1];
        Console.WriteLine(b != 0 && a / b > 2 ? "yes" : "no");
        Console.WriteLine(b == 0 || a % b == 0 ? "yes" : "no");
    }
}
