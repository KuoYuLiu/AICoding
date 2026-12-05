using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int k = int.Parse(Console.ReadLine().Split()[1]);
        int[] a = Console.ReadLine().Split().Select(int.Parse).ToArray();
        var cnt = new Dictionary<int, int>();
        var result = new List<int>();
        for (int i = 0; i < a.Length; i++) {
            cnt.TryGetValue(a[i], out int c);
            cnt[a[i]] = c + 1;
            if (i >= k) {
                int left = a[i - k];
                if (--cnt[left] == 0) cnt.Remove(left);
            }
            if (i >= k - 1) result.Add(cnt.Count);
        }
        Console.WriteLine(string.Join(" ", result));
    }
}
