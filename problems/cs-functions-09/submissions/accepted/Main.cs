using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static int reverseNum(int n) {
        int r = 0;
        while (n > 0) {
            r = r * 10 + n % 10;
            n /= 10;
        }
        return r;
    }

    static bool isPal(int n) {
        return reverseNum(n) == n;
    }

    static void Main()
    {
        int[] ab = Console.ReadLine().Split().Select(int.Parse).ToArray();
        int count = 0, last = -1;
        for (int x = ab[0]; x <= ab[1]; x++)
            if (isPal(x)) {
                count++;
                last = x;
            }
        if (count == 0) Console.WriteLine("none");
        else Console.WriteLine(count + "\n" + last);
    }
}
