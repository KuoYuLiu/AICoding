using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int n = int.Parse(Console.ReadLine());
        int[] steps = Console.ReadLine().Split().Select(int.Parse).ToArray();
        int total = 0;
        string line = "";
        for (int i = 0; i < n; i++)
        {
            int bonus = steps[i] >= 10000 ? 50 : 10;
            total += bonus;
            line += (i > 0 ? " " : "") + bonus;
        }
        Console.WriteLine(line);
        Console.WriteLine(total);
    }
}
