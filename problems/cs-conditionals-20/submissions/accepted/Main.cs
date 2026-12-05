using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int q = int.Parse(Console.ReadLine());
        for (int k = 0; k < q; k++)
        {
            string s = Console.ReadLine().Trim();
            int sum = 0, n = s.Length;
            for (int i = 0; i < n; i++)
            {
                int d = s[n - 1 - i] - '0';
                if (i % 2 == 1)
                {
                    d *= 2;
                    if (d > 9) d -= 9;
                }
                sum += d;
            }
            if (sum % 10 != 0)
            {
                Console.WriteLine("invalid");
                continue;
            }
            int two = int.Parse(s.Substring(0, 2));
            string org = s[0] == '4' ? "VISA" : (two >= 51 && two <= 55) ? "MASTER" : (two == 34 || two == 37) ? "AMEX" : "OTHER";
            Console.WriteLine("valid " + org);
        }
    }
}
