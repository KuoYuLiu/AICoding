using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    class Ticket {
        public static int Created = 0;
        public int Id;
        public string Owner;

        public Ticket(string owner) {
            Created++;
            Id = Created;
            Owner = owner;
        }
    }

    static void Main()
    {
        Console.ReadLine();
        foreach (string name in Console.ReadLine().Split()) {
            var t = new Ticket(name);
            Console.WriteLine(t.Id + " " + t.Owner);
        }
        Console.WriteLine("total " + Ticket.Created);
    }
}
