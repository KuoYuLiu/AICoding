using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int n = int.Parse(Console.ReadLine());
        string[] ones = { "zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine",
                          "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen",
                          "seventeen", "eighteen", "nineteen" };
        string[] tens = { "", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety" };
        if (n == 0)
        {
            Console.WriteLine("zero");
            return;
        }
        string output = "";
        if (n >= 1000) output += ones[n / 1000] + " thousand";
        int h = n / 100 % 10, r = n % 100;
        if (h > 0) output += (output == "" ? "" : " ") + ones[h] + " hundred";
        if (r > 0)
        {
            string part;
            if (r < 20) part = ones[r];
            else part = tens[r / 10] + (r % 10 > 0 ? "-" + ones[r % 10] : "");
            output += (output == "" ? "" : " ") + part;
        }
        Console.WriteLine(output);
    }
}
