using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        Console.ReadLine();
        int[] a = Console.ReadLine().Split().Select(int.Parse).ToArray();
        int[] cnt = new int[101];
        foreach (int x in a) cnt[x]++;
        int distinct = 0;
        var sorted = new List<int>();
        for (int v = 0; v <= 100; v++) {
            if (cnt[v] > 0) distinct++;
            for (int k = 0; k < cnt[v]; k++) sorted.Add(v);
        }
        Console.WriteLine(string.Join(" ", sorted));
        Console.WriteLine(distinct);
    }
}
