using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int p = int.Parse(Console.ReadLine());
        int[] ins = Console.ReadLine().Split().Select(int.Parse).ToArray();
        int total = 0, i = 0;
        while (total < p && i < ins.Length)
        {
            total += ins[i++];
            Console.WriteLine(total);
        }
        int change = total - p;
        if (change == 0)
        {
            Console.WriteLine("exact");
            return;
        }
        int[] coins = { 1000, 500, 100, 50, 10, 5, 1 };
        var parts = new List<string>();
        foreach (int c in coins)
        {
            if (change >= c)
            {
                parts.Add(c + "x" + change / c);
                change %= c;
            }
        }
        Console.WriteLine(string.Join(" ", parts));
    }
}
