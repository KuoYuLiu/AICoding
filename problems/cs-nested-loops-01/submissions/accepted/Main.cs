using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int[] p = Console.ReadLine().Split().Select(int.Parse).ToArray();
        for (int i = 0; i < p[0]; i++) {
            for (int j = 0; j < p[1]; j++) Console.Write("*");
            Console.WriteLine();
        }
    }
}
