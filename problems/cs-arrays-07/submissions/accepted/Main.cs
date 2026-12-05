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
        var kept = new List<int> { a[0] };
        for (int i = 1; i < a.Length; i++)
            if (a[i] != a[i - 1]) kept.Add(a[i]);
        Console.WriteLine(string.Join(" ", kept));
    }
}
