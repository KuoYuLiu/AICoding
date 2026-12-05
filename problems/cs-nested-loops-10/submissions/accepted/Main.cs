using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int[] p = Console.ReadLine().Split().Select(int.Parse).ToArray();
        int m = p[0], n = p[1];
        bool found = false;
        for (int x = 0; x * 5 <= m; x++) {
            for (int y = 0; x * 5 + y * 3 <= m; y++) {
                int z = n - x - y;
                if (z >= 0 && z % 3 == 0 && x * 5 + y * 3 + z / 3 == m) {
                    Console.WriteLine(x + " " + y + " " + z);
                    found = true;
                }
            }
        }
        if (!found) Console.WriteLine("none");
    }
}
