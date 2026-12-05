using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int n = int.Parse(Console.ReadLine());
        for (int i = 0; i < n; i++)
        {
            int[] p = Console.ReadLine().Split().Select(int.Parse).ToArray();
            int k = p[0];
            if (k == 0) Console.WriteLine("none");
            else Console.WriteLine(((double)p.Skip(1).Sum() / k).ToString("F2"));
        }
    }
}
