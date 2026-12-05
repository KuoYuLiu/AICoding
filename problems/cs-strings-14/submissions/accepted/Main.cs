using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        string s = Console.ReadLine().Trim();
        var sb = new System.Text.StringBuilder();
        int i = 0;
        while (i < s.Length) {
            int j = i;
            while (j < s.Length && s[j] == s[i]) j++;
            sb.Append(s[i]).Append(j - i);
            i = j;
        }
        string packed = sb.ToString();
        Console.WriteLine(packed.Length < s.Length ? packed : s);
    }
}
