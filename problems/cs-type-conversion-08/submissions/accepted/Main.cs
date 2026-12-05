using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int[] p = Console.ReadLine().Split().Select(int.Parse).ToArray();
        Console.WriteLine((p[0] > p[1]).ToString().ToLower());
        Console.WriteLine((p[0] == p[1]).ToString().ToLower());
        Console.WriteLine((p[0] < p[1]).ToString().ToLower());
    }
}
