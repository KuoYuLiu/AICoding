using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        string s = Console.ReadLine().ToLower();
        int[] cnt = new int[26];
        foreach (char c in s)
            if (c >= 'a' && c <= 'z') cnt[c - 'a']++;
        for (int i = 0; i < 26; i++)
            if (cnt[i] > 0) Console.WriteLine((char)('a' + i) + " " + cnt[i]);
    }
}
