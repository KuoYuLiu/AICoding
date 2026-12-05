using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static int toMinutes(string s) {
        bool ok = s.Length == 5 && s[2] == ':' && char.IsDigit(s[0]) && char.IsDigit(s[1]) && char.IsDigit(s[3]) && char.IsDigit(s[4]);
        if (!ok) throw new FormatException("invalid time: " + s);
        int h = int.Parse(s.Substring(0, 2)), m = int.Parse(s.Substring(3));
        if (h > 23 || m > 59) throw new FormatException("invalid time: " + s);
        return h * 60 + m;
    }

    static void Main()
    {
        string[] p = Console.ReadLine().Split();
        try {
            int x = toMinutes(p[0]);
            int y = toMinutes(p[1]);
            Console.WriteLine(y - x);
        } catch (FormatException e) {
            Console.WriteLine(e.Message);
        }
    }
}
