using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int[] p = Console.ReadLine().Split().Select(int.Parse).ToArray();
        int n = p[0], k = p[1];
        bool[] gone = new bool[n + 1];
        int left = n, pos = 0, count = 0;
        var order = new List<int>();
        while (left > 0)
        {
            pos = pos % n + 1;
            if (gone[pos]) continue;
            if (++count == k)
            {
                gone[pos] = true;
                order.Add(pos);
                left--;
                count = 0;
            }
        }
        Console.WriteLine(string.Join(" ", order));
    }
}
