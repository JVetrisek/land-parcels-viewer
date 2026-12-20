<?php

declare(strict_types=1);

namespace App\Enum;

enum LandType: string
{
    case ArableGround = 'ArableGround';
    case BuiltUpArea = 'BuiltUpArea';
    case Forest = 'Forest';
    case Garden = 'Garden';
    case Grassland = 'Grassland';
    case Orchard = 'Orchard';
    case OtherArea = 'OtherArea';
    case Vineyard = 'Vineyard';
    case WaterArea = 'WaterArea';

    public function label(): string
    {
        return match ($this) {
            self::ArableGround => 'Orná půda',
            self::BuiltUpArea => 'Zastavěná plocha a nádvoří',
            self::Forest => 'Lesní pozemek',
            self::Garden => 'Zahrada',
            self::Grassland => 'Trvalý travní porost',
            self::Orchard => 'Ovocný sad',
            self::OtherArea => 'Ostatní plocha',
            self::Vineyard => 'Vinice',
            self::WaterArea => 'Vodní plocha',
        };
    }
}
