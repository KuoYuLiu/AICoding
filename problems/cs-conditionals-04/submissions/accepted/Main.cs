using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int[] p = Console.ReadLine().Split().Select(int.Parse).ToArray();

        if (p[0] > p[1]) Console.WriteLine(p[0]);
        else Console.WriteLine(p[1]);
    }
}
