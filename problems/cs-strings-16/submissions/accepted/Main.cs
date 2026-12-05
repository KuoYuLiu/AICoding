using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        string[] w = Console.ReadLine().Split();
        int[] cnt = new int[26];
        foreach (char c in w[0]) cnt[c - 'a']++;
        foreach (char c in w[1]) cnt[c - 'a']--;
        bool ok = true;
        for (int i = 0; i < 26; i++)
            if (cnt[i] != 0) ok = false;
        Console.WriteLine(ok ? "yes" : "no");
    }
}
