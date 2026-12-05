using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int[] cnt = new int[14];
        foreach (int x in Console.ReadLine().Split().Select(int.Parse)) cnt[x]++;
        int fours = cnt.Count(v => v == 4), threes = cnt.Count(v => v == 3), pairs = cnt.Count(v => v == 2);
        bool straight = false;
        for (int s = 1; s + 4 <= 13; s++)
            if (cnt[s] > 0 && cnt[s + 1] > 0 && cnt[s + 2] > 0 && cnt[s + 3] > 0 && cnt[s + 4] > 0) straight = true;
        string r = fours > 0 ? "four" : (threes > 0 && pairs > 0) ? "full house" : straight ? "straight" : threes > 0 ? "three" : pairs == 2 ? "two pairs" : pairs == 1 ? "pair" : "none";
        Console.WriteLine(r);
    }
}
