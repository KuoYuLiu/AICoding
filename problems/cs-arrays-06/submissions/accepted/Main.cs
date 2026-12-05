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
        int[] cnt = new int[7];
        foreach (int x in ReadInts()) cnt[x]++;
        for (int d = 1; d <= 6; d++) Console.WriteLine(d + ": " + cnt[d]);
    }
}
