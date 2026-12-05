using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        string s = Console.ReadLine().Trim();
        int[] last = Enumerable.Repeat(-1, 26).ToArray();
        int start = 0, best = 0, bestStart = 0;
        for (int i = 0; i < s.Length; i++) {
            int c = s[i] - 'a';
            if (last[c] >= start) start = last[c] + 1;
            last[c] = i;
            if (i - start + 1 > best) {
                best = i - start + 1;
                bestStart = start;
            }
        }
        Console.WriteLine(best);
        Console.WriteLine(s.Substring(bestStart, best));
    }
}
