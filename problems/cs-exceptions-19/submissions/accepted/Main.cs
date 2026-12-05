using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static bool isLeap(int y) {
        return (y % 4 == 0 && y % 100 != 0) || y % 400 == 0;
    }

    static int dayOfYear(string s) {
        bool ok = s.Length == 10 && s[4] == '-' && s[7] == '-';
        foreach (int i in new[] { 0, 1, 2, 3, 5, 6, 8, 9 })
            if (ok && !char.IsDigit(s[i])) ok = false;
        if (!ok) throw new FormatException("bad format: " + s);
        int y = int.Parse(s.Substring(0, 4)), m = int.Parse(s.Substring(5, 2)), d = int.Parse(s.Substring(8, 2));
        if (m < 1 || m > 12) throw new FormatException("bad month: " + s);
        int[] days = { 31, isLeap(y) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31 };
        if (d < 1 || d > days[m - 1]) throw new FormatException("bad day: " + s);
        int total = d;
        for (int i = 0; i < m - 1; i++) total += days[i];
        return total;
    }

    static void Main()
    {
        int q = int.Parse(Console.ReadLine());
        for (int i = 0; i < q; i++) {
            string s = Console.ReadLine().Trim();
            try {
                Console.WriteLine(dayOfYear(s));
            } catch (FormatException e) {
                Console.WriteLine(e.Message);
            }
        }
    }
}
