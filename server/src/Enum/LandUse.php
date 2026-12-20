<?php

declare(strict_types=1);

namespace App\Enum;

enum LandUse: string
{
    case ArtificialWatercourse = 'ArtificialWatercourse';
    case ArtificialWaterTank = 'ArtificialWaterTank';
    case Cemetery = 'Cemetery';
    case CulturalArea = 'CulturalArea';
    case Dump = 'Dump';
    case ForestedAreaWithBuilding = 'ForestedAreaWithBuilding';
    case ForestTreeNursery = 'ForestTreeNursery';
    case Greenery = 'Greenery';
    case Greenhouse = 'Greenhouse';
    case HandlingArea = 'HandlingArea';
    case InfertileLand = 'InfertileLand';
    case NaturalWatercourse = 'NaturalWatercourse';
    case NaturalWaterTank = 'NaturalWaterTank';
    case NonProductionForest = 'NonProductionForest';
    case OtherArea = 'OtherArea';
    case OtherRoads = 'OtherRoads';
    case OtherTrafficAreas = 'OtherTrafficAreas';
    case PhotovoltaicPowerPlant = 'PhotovoltaicPowerPlant';
    case Pond = 'Pond';
    case Railway = 'Railway';
    case RecreationArea = 'RecreationArea';
    case Road = 'Road';
    case Ruins = 'Ruins';
    case SharedYard = 'SharedYard';
    case TreePlantation = 'TreePlantation';
    case WaterloggedArea = 'WaterloggedArea';
    case WaterSurfaceWithBuilding = 'WaterSurfaceWithBuilding';

    public function label(): string
    {
        return match ($this) {
            self::ArtificialWatercourse => 'Koryto vodního toku umělé',
            self::ArtificialWaterTank => 'Vodní nádrž umělá',
            self::Cemetery => 'Hřbitov, urnový háj',
            self::CulturalArea => 'Kulturní a osvětová plocha',
            self::Dump => 'Skládka',
            self::ForestedAreaWithBuilding => 'Lesní pozemek, na kterém je budova',
            self::ForestTreeNursery => 'Školka',
            self::Greenery => 'Zeleň',
            self::Greenhouse => 'Skleník, pařeniště',
            self::HandlingArea => 'Manipulační plocha',
            self::InfertileLand => 'Neplodná půda',
            self::NaturalWatercourse => 'Koryto vodního toku přirozené nebo upravené',
            self::NaturalWaterTank => 'Vodní nádrž přírodní',
            self::NonProductionForest => 'Les jiný než hospodářský',
            self::OtherArea => 'Jiná plocha',
            self::OtherRoads => 'Ostatní komunikace',
            self::OtherTrafficAreas => 'Ostatní dopravní plocha',
            self::PhotovoltaicPowerPlant => 'Fotovoltaická elektrárna',
            self::Pond => 'Rybník',
            self::Railway => 'Dráha',
            self::RecreationArea => 'Sportoviště a rekreační plocha',
            self::Road => 'Silnice',
            self::Ruins => 'Zbořeniště',
            self::SharedYard => 'Společný dvůr',
            self::TreePlantation => 'Plantáž dřevin',
            self::WaterloggedArea => 'Zamokřená plocha',
            self::WaterSurfaceWithBuilding => 'Vodní plocha, na které je budova',
        };
    }
}
