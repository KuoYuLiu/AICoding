using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        Console.ReadLine();
        int[] a = Console.ReadLine().Split().Select(int.Parse).ToArray();
        int moves = 0;
        for (int i = 1; i < a.Length; i++) {
            int key = a[i], j = i - 1;
            while (j >= 0 && a[j] > key) {
                a[j + 1] = a[j];
                j--;
                moves++;
            }
            a[j + 1] = key;
        }
        Console.WriteLine(string.Join(" ", a));
        Console.WriteLine(moves);
    }
}
