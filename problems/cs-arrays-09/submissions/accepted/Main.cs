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
        long[] pre = new long[a.Length + 1];
        for (int i = 1; i <= a.Length; i++) pre[i] = pre[i - 1] + a[i - 1];
        int q = int.Parse(Console.ReadLine());
        for (int k = 0; k < q; k++) {
            int[] lr = ReadInts();
            Console.WriteLine(pre[lr[1]] - pre[lr[0] - 1]);
        }
    }
}
