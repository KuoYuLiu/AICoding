using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int[] p = Console.ReadLine().Split().Select(int.Parse).ToArray();

        int k = p.Count(x => x > 0);
        Console.WriteLine(k);
        Console.WriteLine((p[0] > 0 && p[1] > 0 && p[2] > 0).ToString().ToLower());
        Console.WriteLine((p[0] == 0 || p[1] == 0 || p[2] == 0).ToString().ToLower());
    }
}
