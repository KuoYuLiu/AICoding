using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        string s = Console.ReadLine().Trim();
        var cnt = new Dictionary<char, int>();
        foreach (char c in s) {
            cnt.TryGetValue(c, out int k);
            cnt[c] = k + 1;
        }
        for (int i = 0; i < s.Length; i++)
            if (cnt[s[i]] == 1) {
                Console.WriteLine(s[i] + " " + (i + 1));
                return;
            }
        Console.WriteLine("none");
    }
}
