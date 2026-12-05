using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        Console.ReadLine();
        int[] a = Console.ReadLine().Split().Select(int.Parse).ToArray();
        Console.ReadLine();
        foreach (string t in Console.ReadLine().Split()) {
            int x = int.Parse(t);
            int lo = 0, hi = a.Length - 1, steps = 0;
            bool found = false;
            while (lo <= hi) {
                int mid = lo + (hi - lo) / 2;
                steps++;
                if (a[mid] == x) {
                    found = true;
                    break;
                }
                if (a[mid] < x) lo = mid + 1;
                else hi = mid - 1;
            }
            Console.WriteLine((found ? "yes" : "no") + " " + steps);
        }
    }
}
