using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int n = int.Parse(Console.ReadLine());
        int[] v = Console.ReadLine().Split().Select(int.Parse).ToArray();
        int w = n.ToString().Length;
        for (int i = 1; i <= n; i++)
        {
            string line = i.ToString().PadLeft(w) + " |";
            if (v[i - 1] > 0) line += " " + new string('#', v[i - 1]);
            Console.WriteLine(line);
        }
    }
}
