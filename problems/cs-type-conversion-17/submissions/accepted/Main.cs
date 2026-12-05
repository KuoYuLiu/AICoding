using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int q = int.Parse(Console.ReadLine());
        for (int i = 0; i < q; i++)
        {
            string[] parts = Console.ReadLine().Trim().Split('.');
            long v = 0;
            bool ok = parts.Length == 4;
            foreach (string part in parts)
            {
                if (!ok) break;
                if (part.Length == 0 || part.Length > 3 || !part.All(char.IsDigit)) ok = false;
                else if (int.Parse(part) > 255) ok = false;
                else v = v * 256 + int.Parse(part);
            }
            Console.WriteLine(ok ? v.ToString() : "invalid");
        }
    }
}
