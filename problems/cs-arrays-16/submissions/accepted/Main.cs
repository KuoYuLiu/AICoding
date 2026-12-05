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
        int[] a = ReadInts();
        int[] rank = new int[a.Length];
        for (int i = 0; i < a.Length; i++) {
            rank[i] = 1;
            for (int j = 0; j < a.Length; j++)
                if (a[j] > a[i]) rank[i]++;
        }
        Console.WriteLine(string.Join(" ", rank));
    }
}
