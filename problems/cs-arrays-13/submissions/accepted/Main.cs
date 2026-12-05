using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static int[] ReadInts() {
        return Console.ReadLine().Split().Select(int.Parse).ToArray();
    }

    static void Main()
    {
        Console.ReadLine();
        int[] cnt = new int[1001];
        foreach (int x in ReadInts()) cnt[x]++;
        int best = 0;
        for (int v = 1; v <= 1000; v++)
            if (cnt[v] > cnt[best]) best = v;
        Console.WriteLine(best + " " + cnt[best]);
    }
}
